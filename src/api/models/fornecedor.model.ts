export interface Fornecedor {
  id: string;
  name: string;
  cnpj?: string;
  phone?: string;
  email?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFornecedorDTO {
  name: string;
  cnpj?: string;
  phone?: string;
  email?: string;
}

export interface UpdateFornecedorDTO {
  name?: string;
  cnpj?: string;
  phone?: string;
  email?: string;
  active?: boolean;
}
