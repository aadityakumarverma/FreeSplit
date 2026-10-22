import { IContactRepository } from '../../domain/repositories/ContactRepository';
import { Contact } from '../../domain/models/Group';

const MOCK_CONTACTS: Contact[] = [
  {
    id: 'contact_1',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    avatar: 'P',
  },
  {
    id: 'contact_2',
    name: 'Aarav Patel',
    email: 'aarav.patel@example.com',
    avatar: 'A',
  },
  {
    id: 'contact_3',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@example.com',
    avatar: 'S',
  },
  {
    id: 'contact_4',
    name: 'Rohit Kumar',
    email: 'rohit.kumar@example.com',
    avatar: 'R',
  },
  {
    id: 'contact_5',
    name: 'Vikram Malhotra',
    email: 'vikram.m@example.com',
    avatar: 'V',
  },
  {
    id: 'contact_6',
    name: 'Ananya Sen',
    email: 'ananya.sen@example.com',
    avatar: 'A',
  },
  {
    id: 'contact_7',
    name: 'Karan Mehra',
    email: 'karan.mehra@example.com',
    avatar: 'K',
  },
  {
    id: 'contact_8',
    name: 'Rohan Gupta',
    email: 'rohan.g@example.com',
    avatar: 'R',
  },
];

export class MockContactRepository implements IContactRepository {
  async getContacts(): Promise<Contact[]> {
    // Simulate slight async response
    return [...MOCK_CONTACTS];
  }

  async searchContacts(query: string): Promise<Contact[]> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [...MOCK_CONTACTS];
    }
    return MOCK_CONTACTS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }
}

export const contactRepositoryInstance = new MockContactRepository();
