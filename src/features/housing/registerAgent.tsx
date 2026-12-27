import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { api } from '../../lib/api'

const MAX_SIZE = 5 * 1024 * 1024
const NIGERIAN_NUMBER = /^(\+234|0)[789]\d{9}$/

export const IMAGES = 'image/jpeg,image/png'
export const IMAGES_OR_PDF = `${IMAGES},application/pdf`

const file = (accept: string, message: string) =>
  z
    .instanceof(File, { message })
    .refine(({ size }) => size <= MAX_SIZE, 'This file is bigger than 5 MB.')
    .refine(({ type }) => accept.split(',').includes(type), 'This type of file is not allowed.')

const phone = (message: string) => z.string().trim().regex(NIGERIAN_NUMBER, message)

export const agentSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Enter your full name.').max(150),
    email: z.email('Enter an email address, like name@example.com.'),
    phoneNumber: phone('Enter a Nigerian number, like 08031234567.'),
    password: z.string().min(8, 'Use at least 8 characters.').max(100),
    stateId: z.string().min(1, 'Choose a state.'),
    lgaId: z.string().min(1, 'Choose an LGA.'),
    officeAddress: z.string().trim().min(5, 'Enter your office or home address.').max(300),
    businessName: z.string().trim().max(150),
    guarantorName: z.string().trim().min(3, 'Enter the full name of your guarantor.').max(150),
    guarantorPhone: phone('Enter a Nigerian number, like 08031234567.'),
    idType: z.string().min(1, 'Choose your ID.'),
    passportPhoto: file(IMAGES, 'Add your passport photo.'),
    idCard: file(IMAGES_OR_PDF, 'Add your ID card.'),
    cacCertificate: file(IMAGES_OR_PDF, 'Add a file.').optional(),
    acceptTerms: z.boolean().refine(Boolean, 'You must agree before you send.'),
  })
  .refine(({ phoneNumber, guarantorPhone }) => phoneNumber !== guarantorPhone, {
    path: ['guarantorPhone'],
    message: 'Your guarantor must be another person.',
  })

export type AgentForm = z.infer<typeof agentSchema>

function toFormData(values: AgentForm) {
  const form = new FormData()
  form.append('FullName', values.fullName)
  form.append('Email', values.email)
  form.append('PhoneNumber', values.phoneNumber)
  form.append('Password', values.password)
  form.append('LgaId', values.lgaId)
  form.append('OfficeAddress', values.officeAddress)
  if (values.businessName) form.append('BusinessName', values.businessName)
  form.append('GuarantorName', values.guarantorName)
  form.append('GuarantorPhone', values.guarantorPhone)
  form.append('IdType', values.idType)
  form.append('AcceptTerms', String(values.acceptTerms))
  form.append('PassportPhoto', values.passportPhoto)
  form.append('IdCard', values.idCard)
  if (values.cacCertificate) form.append('CacCertificate', values.cacCertificate)
  return form
}

export function useRegisterAgent() {
  return useMutation({
    mutationFn: (values: AgentForm) =>
      api.post<{ reference: string; message: string }>('/api/agents/register', toFormData(values)),
  })
}