import { api } from '../../lib/api'
import type { TrainerApplication } from './shema'


export interface RegistrationReceipt {
  reference: string
  message: string
}

export function registerTrainer(application: TrainerApplication) {
  // The backend finds the state from the LGA, and does not need to know that "Other" was ticked.
  
  const { stateId: _stateId, teachesOther, otherSkill, ...rest } = application
console.log(_stateId)
  const details = {
    ...rest,
    otherSkill: teachesOther ? otherSkill : '',
    willingToTravel: rest.willingToTravel === 'yes',
    hasSmartphone: rest.hasSmartphone === 'yes',
    hasVenueOrEquipment: rest.hasVenueOrEquipment === 'yes',
  }

  const form = new FormData()
  for (const [name, value] of Object.entries(details)) {
    if (value === '') continue
    if (value instanceof File) form.append(name, value)
    else if (Array.isArray(value)) value.forEach((item) => form.append(name, item))
    else form.append(name, String(value))
  }

  return api.post<RegistrationReceipt>('/api/trainers/register', form)
}