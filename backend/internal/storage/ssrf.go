package storage

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

var (
	ErrDisallowedDestination = errors.New("destination address is disallowed by SSRF security policy")
	ErrInvalidScheme         = errors.New("only http and https schemes are permitted")
	ErrEmptyHostname         = errors.New("hostname cannot be empty")
)

// isDisallowedIP evaluates whether an IP address belongs to loopback, private, link-local,
// multicast, broadcast, or cloud provider metadata networks.
func isDisallowedIP(ip net.IP) bool {
	if ip == nil {
		return true
	}

	// Standard Go network classifications
	if ip.IsLoopback() || // 127.0.0.0/8, ::1
		ip.IsPrivate() || // 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, fc00::/7
		ip.IsLinkLocalUnicast() || // 169.254.0.0/16, fe80::/10
		ip.IsLinkLocalMulticast() ||
		ip.IsMulticast() ||
		ip.IsUnspecified() { // 0.0.0.0, ::
		return true
	}

	// Explicit check for IPv4-mapped IPv6 loopback / private
	if ipv4 := ip.To4(); ipv4 != nil {
		if ipv4[0] == 127 || ipv4[0] == 10 || ipv4[0] == 0 {
			return true
		}
		if ipv4[0] == 172 && ipv4[1] >= 16 && ipv4[1] <= 31 {
			return true
		}
		if ipv4[0] == 192 && ipv4[1] == 168 {
			return true
		}
		// Cloud metadata (AWS, GCP, Azure, DigitalOcean) 169.254.169.254
		if ipv4[0] == 169 && ipv4[1] == 254 {
			return true
		}
	}

	return false
}

// ValidateURL performs deep validation of a target URL to prevent Server-Side Request Forgery (SSRF).
// It verifies the scheme, hostname, and resolves DNS to ensure all destination IP addresses
// do not resolve to internal, private, loopback, or cloud metadata endpoints.
func ValidateURL(rawURL string) error {
	trimmed := strings.TrimSpace(rawURL)
	if trimmed == "" {
		return errors.New("URL cannot be empty")
	}

	parsed, err := url.Parse(trimmed)
	if err != nil {
		return fmt.Errorf("parsing URL: %w", err)
	}

	scheme := strings.ToLower(parsed.Scheme)
	if scheme != "http" && scheme != "https" {
		return ErrInvalidScheme
	}

	host := parsed.Hostname()
	if host == "" {
		return ErrEmptyHostname
	}

	// Block standard loopback and metadata names explicitly
	lowerHost := strings.ToLower(host)
	if lowerHost == "localhost" ||
		strings.HasSuffix(lowerHost, ".localhost") ||
		strings.HasSuffix(lowerHost, ".internal") ||
		strings.HasSuffix(lowerHost, ".local") ||
		lowerHost == "metadata.google.internal" ||
		lowerHost == "instance-data" {
		return fmt.Errorf("%w: hostname %s is reserved", ErrDisallowedDestination, host)
	}

	// If hostname is directly an IP address
	if directIP := net.ParseIP(host); directIP != nil {
		if isDisallowedIP(directIP) {
			return fmt.Errorf("%w: IP %s is non-routable or private", ErrDisallowedDestination, host)
		}
		return nil
	}

	// Resolve hostname to IP addresses with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	ips, err := net.DefaultResolver.LookupIP(ctx, "ip", host)
	if err != nil {
		return fmt.Errorf("resolving host IP addresses: %w", err)
	}

	if len(ips) == 0 {
		return fmt.Errorf("no IP addresses resolved for host %s", host)
	}

	for _, ip := range ips {
		if isDisallowedIP(ip) {
			return fmt.Errorf("%w: host %s resolves to disallowed IP %s", ErrDisallowedDestination, host, ip.String())
		}
	}

	return nil
}

// SafeHTTPClient creates an HTTP client equipped with custom dialing logic and redirect validation
// to strictly enforce SSRF prevention against DNS rebinding, internal network scanning, and redirect bypasses.
func SafeHTTPClient(timeout time.Duration) *http.Client {
	if timeout <= 0 {
		timeout = 15 * time.Second
	}

	dialer := &net.Dialer{
		Timeout:   10 * time.Second,
		KeepAlive: 30 * time.Second,
	}

	transport := &http.Transport{
		Proxy: http.ProxyFromEnvironment,
		DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
			host, port, err := net.SplitHostPort(addr)
			if err != nil {
				return nil, err
			}

			// Validate IP directly
			if ip := net.ParseIP(host); ip != nil {
				if isDisallowedIP(ip) {
					return nil, fmt.Errorf("%w: direct dial to IP %s is blocked", ErrDisallowedDestination, ip.String())
				}
				return dialer.DialContext(ctx, network, addr)
			}

			// Resolve host and check each IP
			ips, err := net.DefaultResolver.LookupIP(ctx, "ip", host)
			if err != nil {
				return nil, fmt.Errorf("resolving host %s: %w", host, err)
			}
			if len(ips) == 0 {
				return nil, fmt.Errorf("no IP address found for %s", host)
			}

			for _, ip := range ips {
				if isDisallowedIP(ip) {
					return nil, fmt.Errorf("%w: host %s resolves to disallowed IP %s", ErrDisallowedDestination, host, ip.String())
				}
			}

			// Dial the first verified IP
			targetAddr := net.JoinHostPort(ips[0].String(), port)
			return dialer.DialContext(ctx, network, targetAddr)
		},
		MaxIdleConns:          100,
		IdleConnTimeout:       90 * time.Second,
		TLSHandshakeTimeout:   10 * time.Second,
		ExpectContinueTimeout: 1 * time.Second,
	}

	client := &http.Client{
		Transport: transport,
		Timeout:   timeout,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= 10 {
				return errors.New("stopped after 10 redirects")
			}
			if err := ValidateURL(req.URL.String()); err != nil {
				return fmt.Errorf("redirect destination blocked by SSRF policy: %w", err)
			}
			return nil
		},
	}

	return client
}

// FetchBoundedURL downloads content from a validated external URL ensuring SSRF prevention
// and enforcing a maximum download byte limit.
func FetchBoundedURL(ctx context.Context, client *http.Client, targetURL string, maxBytes int64) ([]byte, string, error) {
	if err := ValidateURL(targetURL); err != nil {
		return nil, "", err
	}

	if client == nil {
		client = SafeHTTPClient(15 * time.Second)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, targetURL, nil)
	if err != nil {
		return nil, "", fmt.Errorf("creating fetch request: %w", err)
	}

	resp, err := client.Do(req)
	if err != nil {
		return nil, "", fmt.Errorf("executing fetch: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, "", fmt.Errorf("upstream responded with HTTP %d", resp.StatusCode)
	}

	contentType := resp.Header.Get("Content-Type")

	limitReader := io.LimitReader(resp.Body, maxBytes+1)
	data, err := io.ReadAll(limitReader)
	if err != nil {
		return nil, "", fmt.Errorf("reading response data: %w", err)
	}

	if int64(len(data)) > maxBytes {
		return nil, "", fmt.Errorf("content exceeds maximum limit of %d bytes", maxBytes)
	}

	return data, contentType, nil
}
