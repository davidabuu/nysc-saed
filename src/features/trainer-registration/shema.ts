

import { z } from 'zod'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const NIGERIAN_PHONE = /^(\+234|0)[789]\d{9}$/

const required = (message: string) => z.string().trim().min(1, message)
const phone = z.string().trim().regex(NIGERIAN_PHONE, 'Enter a Nigerian number, like 08012345678.')

function isAdult(date: string) {
  const birthday = new Date(date)
  birthday.setFullYear(birthday.getFullYear() + 18)
  return birthday <= new Date()
}

const file = (types: string[], typeMessage: string) =>
  z
    .custom<File>((value) => value instanceof File, 'Choose a file.')
    .refine((value) => !(value instanceof File) || value.size <= MAX_FILE_SIZE, 'Choose a file smaller than 5 MB.')
    .refine((value) => !(value instanceof File) || types.includes(value.type), typeMessage)

const image = file(['image/jpeg', 'image/png'], 'Choose a JPG or PNG picture.')
const pdf = file(['application/pdf'], 'Choose a PDF file.')
const pdfOrImage = file(['application/pdf', 'image/jpeg', 'image/png'], 'Choose a PDF, JPG or PNG file.')

export const accountSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name.').max(150),
  email: z.email('Enter an email address, like name@example.com.'),
  phoneNumber: phone,
  password: z.string().min(8, 'Use at least 8 characters.').max(100),
})

export const personalSchema = z.object({
  dateOfBirth: required('Enter your date of birth.').refine(isAdult, 'You must be at least 18 years old.'),
  gender: required('Choose your gender.'),
  nin: z.string().trim().regex(/^\d{11}$/, 'Your NIN has 11 digits, with no spaces.'),
  idType: required('Choose the ID you will upload.'),
  idNumber: required('Enter the number on your ID.').max(50),
  nextOfKinName: required('Enter your next of kin’s name.').max(150),
  nextOfKinPhone: phone,
})

export const locationSchema = z.object({
  stateId: required('Choose your state.'),
  lgaId: required('Choose your LGA.'),
  ward: required('Enter your ward.').max(100),
  residentialAddress: required('Enter your home address.').max(300),
  trainingCentreAddress: z.string().trim().max(300),
  willingToTravel: required('Choose yes or no.'),
})

export const skillsSchema = z
  .object({
    categoryId: required('Choose a category.'),
    skillIds: z.array(z.string()),
    teachesOther: z.boolean(),
    otherSkill: z.string().trim().max(100),
    experience: required('Choose your years of experience.'),
    highestQualification: required('Choose your qualification.'),
    previousTraining: z.string().trim().max(1000),
    languages: z.array(z.string()).min(1, 'Choose at least one language.'),
    bio: z.string().trim().min(20, 'Write at least 20 characters.').max(300),
    hasSmartphone: required('Choose yes or no.'),
    hasVenueOrEquipment: required('Choose yes or no.'),
  })
  .refine((values) => values.skillIds.length > 0 || values.teachesOther, {
    path: ['skillIds'],
    message: 'Choose at least one skill, or choose Other.',
  })
  .refine((values) => !values.teachesOther || values.otherSkill.length >= 3, {
    path: ['otherSkill'],
    message: 'Type the skill you teach.',
  })

export const bankSchema = z.object({
  bankCode: required('Choose your bank.'),
  accountNumber: z.string().trim().regex(/^\d{10}$/, 'An account number has 10 digits.'),
  accountName: required('Enter the name on the account.').max(150),
})

export const documentsSchema = z.object({
  passportPhoto: image,
  idDocument: pdfOrImage,
  certificate: pdfOrImage,
  cv: pdf,
  schemeOfWork: pdf,
  acceptCodeOfConduct: z.boolean().refine(Boolean, 'Accept the code of conduct to continue.'),
  acceptTerms: z.boolean().refine(Boolean, 'Accept the terms to continue.'),
})

export type AccountValues = z.infer<typeof accountSchema>
export type PersonalValues = z.infer<typeof personalSchema>
export type LocationValues = z.infer<typeof locationSchema>
export type SkillsValues = z.infer<typeof skillsSchema>
export type BankValues = z.infer<typeof bankSchema>
export type DocumentsValues = z.infer<typeof documentsSchema>

export type TrainerApplication = AccountValues &
  PersonalValues &
  LocationValues &
  SkillsValues &
  BankValues &
  DocumentsValues