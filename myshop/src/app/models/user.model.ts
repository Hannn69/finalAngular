export type Access = 'admin' | 'customer';

export interface Role {
  name: string;
  access: Access;
}

export interface User {
  username: string;
  name: string;
  role: string;
}

// The signed-in user
export interface Profile extends User {
  access: Access;
}
