export interface Flight {
  id: string;
  flightNumber: string;
  time: string;
  destination: string;
  status: 'pending' | 'in-progress' | 'delivered';
  mealCount: number;
  airline: string;
}

export type FlightStatus = 'pending' | 'in-progress' | 'delivered';