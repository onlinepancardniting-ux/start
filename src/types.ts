export type RelationType = 'S/O' | 'W/O' | 'D/O' | 'C/O' | ''

export interface ExtractedData {
  documentType: 'Aadhar' | 'PAN' | 'Voter ID' | 'Unknown'
  name: string
  aadharNumber: string
  panNumber: string
  gender: 'Male' | 'Female' | 'Transgender' | ''
  relationType: RelationType
  relativeName: string
  fatherNameFromPan: string
  address: string
  mobileNumber: string
  rawText: string
}
