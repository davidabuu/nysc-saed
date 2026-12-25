export interface Option {
  value: string
  label: string
}

export const GENDERS: Option[] = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
]

export const YES_NO: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

export const ID_TYPES: Option[] = [
  { value: 'NinSlip', label: 'NIN slip' },
  { value: 'VotersCard', label: 'Voter’s card' },
  { value: 'DriversLicense', label: 'Driver’s licence' },
  { value: 'InternationalPassport', label: 'International passport' },
]

export const EXPERIENCE: Option[] = [
  { value: 'ZeroToOne', label: '0 to 1 year' },
  { value: 'TwoToThree', label: '2 to 3 years' },
  { value: 'FourToFive', label: '4 to 5 years' },
  { value: 'SixToTen', label: '6 to 10 years' },
  { value: 'MoreThanTen', label: 'More than 10 years' },
]

export const QUALIFICATIONS: Option[] = [
  { value: 'Ssce', label: 'SSCE' },
  { value: 'Ond', label: 'OND' },
  { value: 'Hnd', label: 'HND' },
  { value: 'Bsc', label: 'BSc' },
  { value: 'Msc', label: 'MSc' },
  { value: 'VocationalCertificate', label: 'Vocational certificate' },
  { value: 'Other', label: 'Other' },
]

export const LANGUAGES = ['English', 'Pidgin', 'Hausa', 'Yoruba', 'Igbo', 'Other']

// Check these codes with the payment company before real money moves.
export const BANKS: Option[] = [
  { value: '044', label: 'Access Bank' },
  { value: '050', label: 'Ecobank' },
  { value: '070', label: 'Fidelity Bank' },
  { value: '011', label: 'First Bank' },
  { value: '214', label: 'FCMB' },
  { value: '058', label: 'GTBank' },
  { value: '082', label: 'Keystone Bank' },
  { value: '076', label: 'Polaris Bank' },
  { value: '221', label: 'Stanbic IBTC Bank' },
  { value: '232', label: 'Sterling Bank' },
  { value: '032', label: 'Union Bank' },
  { value: '033', label: 'UBA' },
  { value: '215', label: 'Unity Bank' },
  { value: '035', label: 'Wema Bank' },
  { value: '057', label: 'Zenith Bank' },
]