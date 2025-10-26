export interface Compartment {
  id: string;
  name: string;
  type: 'drawer' | 'upper' | 'lower' | 'middle';
  itemCount: number;
  capacity: number;
  fillPercentage: number;
  status: 'full' | 'partial' | 'low' | 'empty';
}

export interface Trolley {
  id: string;
  flightId: string;
  trolleyNumber: number;
  compartments: Compartment[];
}

export type CompartmentStatus = 'full' | 'partial' | 'low' | 'empty';