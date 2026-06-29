export interface Trip {
  _id?: string;
  name: string;
  code: string;
  length: number;
  start: string;
  resort: string;
  perPerson: number;
  image: string;
  description: string;
}

export type TripPayload = Trip;

export const createEmptyTrip = (): Trip => ({
  name: '',
  code: '',
  length: 1,
  start: '',
  resort: '',
  perPerson: 0,
  image: 'assets/images/reef1.jpg',
  description: '',
});
