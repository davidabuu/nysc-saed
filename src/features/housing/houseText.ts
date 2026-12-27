export const HOUSE_TYPES = {
  SharedRoom: 'Shared room',
  SingleRoom: 'Single room',
  SelfContain: 'Self-contain',
  Flat: 'Flat',
} as const

export type HouseType = keyof typeof HOUSE_TYPES

/** 350000 becomes "₦350,000" */
export const formatNaira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export const pictureUrl = (houseId: string) =>
  `${import.meta.env.VITE_API_URL}/api/houses/${houseId}/picture`