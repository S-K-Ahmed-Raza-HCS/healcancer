import { describe, it, expect, vi, beforeEach } from 'vitest'

// Use vi.hoisted to define mock variables before they are hoisted to the top with vi.mock
const { mockFindUnique, mockFindFirst, mockCreate } = vi.hoisted(() => {
  return {
    mockFindUnique: vi.fn(),
    mockFindFirst: vi.fn(),
    mockCreate: vi.fn(),
  }
})

// Now mock @prisma/client using the hoisted mocks
vi.mock('@prisma/client', () => {
  return {
    PrismaClient: class {
      patient = {
        findUnique: mockFindUnique,
        findFirst: mockFindFirst,
        create: mockCreate,
      }
    }
  }
})

// Setup other mocks
vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password_mock'),
  },
}))

vi.mock('@/auth', () => ({
  signIn: vi.fn(),
}))

vi.mock('@/lib/email', () => ({
  sendWelcomeEmail: vi.fn(),
}))

vi.mock('@/lib/patient', () => ({
  generatePatientId: vi.fn().mockResolvedValue('HCS-12345678'),
}))

import { registerUser } from '../actions/register'

describe('registerUser server action', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return error if name is missing', async () => {
    const formData = new FormData()
    formData.append('email', 'test@example.com')
    formData.append('password', 'password123')

    const result = await registerUser(formData)
    expect(result.error).toBe('Missing required fields')
  })

  it('should return error if user already exists with email', async () => {
    mockFindUnique.mockResolvedValueOnce({ id: 'existing_user_id' })

    const formData = new FormData()
    formData.append('name', 'John Doe')
    formData.append('email', 'test@example.com')
    formData.append('password', 'password123')

    const result = await registerUser(formData)
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } })
    expect(result.error).toBe('User already exists with this email')
  })

  it('should successfully create patient and return success', async () => {
    mockFindUnique.mockResolvedValueOnce(null)
    mockFindFirst.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({ id: 'new_patient_id' })

    const formData = new FormData()
    formData.append('name', 'John Doe')
    formData.append('email', 'new@example.com')
    formData.append('phone', '1234567890')
    formData.append('relation', 'patient')
    formData.append('password', 'secret123')

    const result = await registerUser(formData)

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        name: 'John Doe',
        patientId: 'HCS-12345678',
        email: 'new@example.com',
        phone: '1234567890',
        relation: 'patient',
        password: 'hashed_password_mock',
      },
    })
    expect(result.success).toBe(true)
  })
})
