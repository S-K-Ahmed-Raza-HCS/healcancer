import { describe, it, expect, afterEach } from "vitest";
import { verifySessionToken, createSyntheticSessionToken, getJwtSecret } from "@/lib/session-token";

describe("Cryptographic JWT Session Token Verification", () => {
  const SECRET = getJwtSecret();
  const WRONG_SECRET = "wrong_secret_key_that_does_not_match_at_all_12345";

  // Case 1: Valid signed doctor token
  it("1. successfully verifies a valid signed doctor token", () => {
    const token = createSyntheticSessionToken({
      sub: "doc_test_12345",
      email: "doctor@hospital.local",
      name: "Dr. Elena Rostova",
      role: "DOCTOR",
      mustChangePassword: false,
    }, SECRET);

    const result = verifySessionToken(token, SECRET);
    expect(result).not.toBeNull();
    expect(result?.sub).toBe("doc_test_12345");
    expect(result?.email).toBe("doctor@hospital.local");
    expect(result?.role).toBe("DOCTOR");
    expect(result?.name).toBe("Dr. Elena Rostova");
    expect(result?.mustChangePassword).toBe(false);
  });

  // Case 2: Token with a modified payload (tampered)
  it("2. rejects a token with a modified payload (tampered)", () => {
    const validToken = createSyntheticSessionToken({
      sub: "patient_12345",
      email: "patient@hospital.local",
      name: "Patient User",
      role: "PATIENT",
    }, SECRET);

    const parts = validToken.split(".");
    // Tamper with payload: change role from PATIENT to DOCTOR
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
    payload.role = "DOCTOR";
    const tamperedPayloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const tamperedToken = `${parts[0]}.${tamperedPayloadB64}.${parts[2]}`;

    const result = verifySessionToken(tamperedToken, SECRET);
    expect(result).toBeNull();
  });

  // Case 3: Token signed with the wrong secret
  it("3. rejects a token signed with the wrong secret", () => {
    const wrongSecretToken = createSyntheticSessionToken({
      sub: "doc_test_12345",
      email: "doctor@hospital.local",
      role: "DOCTOR",
    }, WRONG_SECRET);

    const result = verifySessionToken(wrongSecretToken, SECRET);
    expect(result).toBeNull();
  });

  // Case 4: Expired token
  it("4. rejects an expired token", () => {
    // Generate token that expired 1 hour ago
    const expiredToken = createSyntheticSessionToken({
      sub: "doc_test_12345",
      email: "doctor@hospital.local",
      role: "DOCTOR",
    }, SECRET, { expiresInSeconds: -3600 });

    const result = verifySessionToken(expiredToken, SECRET);
    expect(result).toBeNull();
  });

  // Case 5: Malformed token
  it("5. rejects malformed tokens (wrong parts, bad base64, missing claims)", () => {
    expect(verifySessionToken("")).toBeNull();
    expect(verifySessionToken("not-a-token")).toBeNull();
    expect(verifySessionToken("part1.part2")).toBeNull();
    expect(verifySessionToken("part1.part2.part3.part4")).toBeNull();
    expect(verifySessionToken("invalid_b64.invalid_b64.invalid_b64")).toBeNull();

    // Missing sub claim
    const missingSub = createSyntheticSessionToken({
      sub: "",
      email: "doc@hospital.local",
      role: "DOCTOR",
    }, SECRET);
    expect(verifySessionToken(missingSub, SECRET)).toBeNull();

    // Invalid algorithm (e.g. alg: none)
    const algNone = createSyntheticSessionToken({
      sub: "doc_test_12345",
      email: "doctor@hospital.local",
      role: "DOCTOR",
    }, SECRET, { customHeader: { alg: "none", typ: "JWT" } });
    expect(verifySessionToken(algNone, SECRET)).toBeNull();
  });

  // Case 6: Valid token for an unauthorized role (e.g. PATIENT or NURSE)
  it("6. correctly parses role for an unauthorized role so layout can deny access", () => {
    const patientToken = createSyntheticSessionToken({
      sub: "pat_test_999",
      email: "patient@hospital.local",
      role: "PATIENT",
    }, SECRET);

    const result = verifySessionToken(patientToken, SECRET);
    // Verification itself succeeds because signature and structure are valid
    expect(result).not.toBeNull();
    expect(result?.role).toBe("PATIENT");
    // Layout check: role !== 'DOCTOR' && role !== 'SUPERADMIN' -> Denies access
    const isDoctorOrSuperAdmin = result?.role === "DOCTOR" || result?.role === "SUPERADMIN";
    expect(isDoctorOrSuperAdmin).toBe(false);
  });

  // Fail-closed production JWT verification tests (Task 5)
  describe("Production fail-closed JWT secret validation", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalJwtSecret = process.env.JWT_SECRET;
    const originalEnvironment = process.env.ENVIRONMENT;
    const originalAppEnv = process.env.APP_ENV;

    const STRONG_PROD_SECRET = "production_super_secret_key_at_least_32_chars_long_2026_xyz!";

    const envMap = process.env as Record<string, string | undefined>;

    afterEach(() => {
      // Restore original environment
      if (originalNodeEnv !== undefined) {
        envMap.NODE_ENV = originalNodeEnv;
      } else {
        delete envMap.NODE_ENV;
      }

      if (originalJwtSecret !== undefined) {
        envMap.JWT_SECRET = originalJwtSecret;
      } else {
        delete envMap.JWT_SECRET;
      }

      if (originalEnvironment !== undefined) {
        envMap.ENVIRONMENT = originalEnvironment;
      } else {
        delete envMap.ENVIRONMENT;
      }

      if (originalAppEnv !== undefined) {
        envMap.APP_ENV = originalAppEnv;
      } else {
        delete envMap.APP_ENV;
      }
    });

    it("fails closed when JWT_SECRET is absent in production", () => {
      envMap.NODE_ENV = "production";
      delete envMap.JWT_SECRET;

      expect(getJwtSecret()).toBe("");

      // Even if a token is passed, verifySessionToken must fail closed
      const token = createSyntheticSessionToken({
        sub: "user_test",
        email: "user@test.com",
        role: "DOCTOR",
      }, STRONG_PROD_SECRET);

      expect(verifySessionToken(token)).toBeNull();
    });

    it("fails closed when JWT_SECRET is empty or whitespace in production", () => {
      envMap.NODE_ENV = "production";
      envMap.JWT_SECRET = "   ";

      expect(getJwtSecret()).toBe("");

      const token = createSyntheticSessionToken({
        sub: "user_test",
        email: "user@test.com",
        role: "DOCTOR",
      }, STRONG_PROD_SECRET);

      expect(verifySessionToken(token)).toBeNull();
    });

    it("fails closed when JWT_SECRET uses the default development secret in production", () => {
      envMap.NODE_ENV = "production";
      envMap.JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only";

      expect(getJwtSecret()).toBe("");

      const token = createSyntheticSessionToken({
        sub: "user_test",
        email: "user@test.com",
        role: "DOCTOR",
      }, "dev_jwt_secret_healcancer_2026_local_test_key_only");

      // With default secret parameter or environment secret, it must return null
      expect(verifySessionToken(token)).toBeNull();
      expect(verifySessionToken(token, "dev_jwt_secret_healcancer_2026_local_test_key_only")).toBeNull();
    });

    it("fails closed when JWT_SECRET is shorter than 32 characters in production", () => {
      envMap.NODE_ENV = "production";
      envMap.JWT_SECRET = "short_insecure_key_123";

      expect(getJwtSecret()).toBe("");

      const token = createSyntheticSessionToken({
        sub: "user_test",
        email: "user@test.com",
        role: "DOCTOR",
      }, "short_insecure_key_123");

      expect(verifySessionToken(token)).toBeNull();
      expect(verifySessionToken(token, "short_insecure_key_123")).toBeNull();
    });

    it("fails closed when JWT_SECRET is in the known insecure list in production", () => {
      envMap.NODE_ENV = "production";
      envMap.JWT_SECRET = "secret";

      expect(getJwtSecret()).toBe("");

      const token = createSyntheticSessionToken({
        sub: "user_test",
        email: "user@test.com",
        role: "DOCTOR",
      }, "secret");

      expect(verifySessionToken(token)).toBeNull();
    });

    it("successfully verifies valid tokens in production when a strong secret is configured", () => {
      envMap.NODE_ENV = "production";
      envMap.JWT_SECRET = STRONG_PROD_SECRET;

      expect(getJwtSecret()).toBe(STRONG_PROD_SECRET);

      const token = createSyntheticSessionToken({
        sub: "lab_owner_123",
        email: "lab@hospital.local",
        name: "Dr. Lab Partner",
        role: "LAB_OWNER",
      }, STRONG_PROD_SECRET);

      const verified = verifySessionToken(token);
      expect(verified).not.toBeNull();
      expect(verified?.sub).toBe("lab_owner_123");
      expect(verified?.email).toBe("lab@hospital.local");
      expect(verified?.role).toBe("LAB_OWNER");
    });
  });
});
