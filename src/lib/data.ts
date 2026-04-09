
export type Specialty = 'Spiritual Guidance' | 'Chakra Balancing' | 'Meditation' | 'Life Coaching' | 'Tarot Reading' | 'Breathwork';

export interface MeetingType {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
}

export interface Practitioner {
  id: string;
  name: string;
  title: string;
  bio: string;
  specialties: Specialty[];
  imageUrl: string;
  meetingTypes: MeetingType[];
}

export const PRACTITIONERS: Practitioner[] = [
  {
    id: '1',
    name: 'Elara Moonstone',
    title: 'Intuitive Spiritual Guide',
    bio: 'Helping individuals reconnect with their higher self through ancient wisdom and modern intuitive techniques.',
    specialties: ['Spiritual Guidance', 'Tarot Reading'],
    imageUrl: 'https://picsum.photos/seed/practitioner1/400/400',
    meetingTypes: [
      {
        id: 'm1',
        name: 'Insight Session',
        description: 'A 60-minute intuitive reading to gain clarity on your current life path.',
        price: 120,
        duration: 60
      }
    ]
  },
  {
    id: '2',
    name: 'Caelum Vance',
    title: 'Energy Healer & Meditation Master',
    bio: 'Dedicated to helping you achieve inner peace and energetic alignment.',
    specialties: ['Chakra Balancing', 'Meditation'],
    imageUrl: 'https://picsum.photos/seed/practitioner2/400/400',
    meetingTypes: [
      {
        id: 'm2',
        name: 'Chakra Alignment',
        description: 'Focusing on the 7 energy centers to restore balance and vitality.',
        price: 150,
        duration: 90
      }
    ]
  },
  {
    id: '3',
    name: 'Serafina Thorne',
    title: 'Life Path Coach',
    bio: 'Strategic coaching for soulful entrepreneurs and individuals seeking purpose.',
    specialties: ['Life Coaching', 'Spiritual Guidance'],
    imageUrl: 'https://picsum.photos/seed/practitioner3/400/400',
    meetingTypes: [
      {
        id: 'm3',
        name: 'Purpose Discovery',
        description: 'Uncover your innate talents and align them with your life goals.',
        price: 200,
        duration: 60
      }
    ]
  },
  {
    id: 'zephyr-reed',
    name: 'Zephyr Reed',
    title: 'Breathwork Alchemist',
    bio: 'Specialized in conscious connected breathing to release emotional blockages and restore inner vitality. Zephyr guides you through transformative journeys using the power of your own breath.',
    specialties: ['Breathwork', 'Meditation'],
    imageUrl: 'https://picsum.photos/seed/zephyr/400/400',
    meetingTypes: [
      {
        id: 'bw1',
        name: 'Conscious Breathwork',
        description: 'A guided 60-minute journey using breath to explore altered states of consciousness and deep relaxation.',
        price: 110,
        duration: 60
      }
    ]
  }
];

export interface Booking {
  id: string;
  clientId: string;
  practitionerId: string;
  meetingTypeId: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  amount: number;
  marketplaceFee: number;
  practitionerShare: number;
}

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    clientId: 'c1',
    practitionerId: '1',
    meetingTypeId: 'm1',
    date: '2024-05-20',
    time: '10:00 AM',
    status: 'confirmed',
    amount: 120,
    marketplaceFee: 24,
    practitionerShare: 96
  },
  {
    id: 'b2',
    clientId: 'c2',
    practitionerId: '2',
    meetingTypeId: 'm2',
    date: '2024-05-21',
    time: '02:00 PM',
    status: 'pending',
    amount: 150,
    marketplaceFee: 30,
    practitionerShare: 120
  }
];
