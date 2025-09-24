export type Client = {
  id: string;
  name: string;
  email?: string;
};

export const clients: Client[] = [
  { id: 'c_1', name: 'Acme Corp', email: 'billing@acme.test' },
  { id: 'c_2', name: 'Beta SARL', email: 'contact@beta.test' },
];
