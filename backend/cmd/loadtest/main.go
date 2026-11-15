package main

import (
	"crypto/tls"
	"flag"
	"fmt"
	"net/http"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

type Result struct {
	Endpoint   string
	StatusCode int
	Duration   time.Duration
	Err        error
}

func main() {
	targetFlag := flag.String("url", "http://127.0.0.1:8080", "Target base URL")
	concurrencyFlag := flag.Int("c", 10, "Concurrency level")
	countFlag := flag.Int("n", 30, "Requests per endpoint")
	flag.Parse()

	baseURL := *targetFlag
	var endpoints []string
	if strings.Contains(baseURL, "portal.") {
		endpoints = []string{
			"/api/health",
			"/api/blogs/public",
			"/api/regional/partners",
			"/login",
		}
	} else {
		endpoints = []string{
			"/",
			"/blogs",
			"/services",
			"/api/health",
		}
	}

	concurrency := *concurrencyFlag
	requestsPerEndpoint := *countFlag
	totalRequests := len(endpoints) * requestsPerEndpoint

	fmt.Println("==========================================================")
	fmt.Printf(" Running Go Local Concurrency Benchmark: %d total requests\n", totalRequests)
	fmt.Printf(" Concurrency: %d workers | Base: %s\n", concurrency, baseURL)
	fmt.Println("==========================================================")

	client := &http.Client{
		Transport: &http.Transport{
			MaxIdleConns:        100,
			MaxIdleConnsPerHost: 50,
			IdleConnTimeout:     90 * time.Second,
			TLSClientConfig:     &tls.Config{InsecureSkipVerify: true},
		},
		Timeout: 5 * time.Second,
	}

	queue := make(chan string, totalRequests)
	for _, ep := range endpoints {
		for i := 0; i < requestsPerEndpoint; i++ {
			queue <- ep
		}
	}
	close(queue)

	results := make([]Result, 0, totalRequests)
	var mu sync.Mutex
	var wg sync.WaitGroup
	var successCount int64
	var failCount int64

	start := time.Now()

	for w := 0; w < concurrency; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for ep := range queue {
				t0 := time.Now()
				resp, err := client.Get(baseURL + ep)
				dur := time.Since(t0)

				res := Result{Endpoint: ep, Duration: dur, Err: err}
				if err != nil {
					atomic.AddInt64(&failCount, 1)
				} else {
					res.StatusCode = resp.StatusCode
					resp.Body.Close()
					if resp.StatusCode >= 200 && resp.StatusCode < 400 {
						atomic.AddInt64(&successCount, 1)
					} else {
						atomic.AddInt64(&failCount, 1)
					}
				}

				mu.Lock()
				results = append(results, res)
				mu.Unlock()
			}
		}()
	}

	wg.Wait()
	totalElapsed := time.Since(start)

	// Calculate latency percentiles
	durations := make([]float64, len(results))
	for i, r := range results {
		durations[i] = float64(r.Duration.Milliseconds())
	}
	sort.Float64s(durations)

	p50 := durations[int(float64(len(durations))*0.50)]
	p95 := durations[int(float64(len(durations))*0.95)]
	p99 := durations[int(float64(len(durations))*0.99)]

	var sum float64
	for _, d := range durations {
		sum += d
	}
	avg := sum / float64(len(durations))
	rps := float64(totalRequests) / totalElapsed.Seconds()

	fmt.Println("\n=================== Benchmark Summary ===================")
	fmt.Printf("Total Requests  : %d\n", totalRequests)
	fmt.Printf("Successful      : %d\n", successCount)
	fmt.Printf("Failed          : %d\n", failCount)
	fmt.Printf("Throughput      : %.2f req/sec\n", rps)
	fmt.Printf("Elapsed Time    : %.2fs\n", totalElapsed.Seconds())
	fmt.Printf("P50 Latency     : %.1f ms\n", p50)
	fmt.Printf("P95 Latency     : %.1f ms\n", p95)
	fmt.Printf("P99 Latency     : %.1f ms\n", p99)
	fmt.Printf("Avg Latency     : %.1f ms\n", avg)
	fmt.Println("==========================================================")

	statusCounts := make(map[string]map[int]int)
	for _, r := range results {
		if statusCounts[r.Endpoint] == nil {
			statusCounts[r.Endpoint] = make(map[int]int)
		}
		statusCounts[r.Endpoint][r.StatusCode]++
	}
	for ep, sc := range statusCounts {
		fmt.Printf("  %s: %v\n", ep, sc)
	}

	if failCount > 0 {
		fmt.Println("❌ Benchmark failed: Errors detected.")
	} else {
		fmt.Println("✅ Benchmark PASSED: 100% success rate with zero errors.")
	}
}
