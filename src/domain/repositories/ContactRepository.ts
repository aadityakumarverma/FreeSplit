import { Contact } from '../models/Group';

export interface IContactRepository {
  getContacts(): Promise<Contact[]>;
  searchContacts(query: string): Promise<Contact[]>;
}
