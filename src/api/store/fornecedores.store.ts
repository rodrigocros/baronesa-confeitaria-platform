import { v4 as uuidv4 } from 'uuid';
import type { Fornecedor, CreateFornecedorDTO, UpdateFornecedorDTO } from '../models/fornecedor.model.js';

export class FornecedoresStore {
  private readonly store = new Map<string, Fornecedor>();

  create(dto: CreateFornecedorDTO): Fornecedor {
    const now = new Date();
    const fornecedor: Fornecedor = {
      id: uuidv4(),
      name: dto.name,
      cnpj: dto.cnpj,
      phone: dto.phone,
      email: dto.email,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(fornecedor.id, fornecedor);
    return fornecedor;
  }

  findById(id: string): Fornecedor | undefined {
    return this.store.get(id);
  }

  findAll(): Fornecedor[] {
    return Array.from(this.store.values()).filter((f) => f.active);
  }

  update(id: string, dto: UpdateFornecedorDTO): Fornecedor | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Fornecedor = {
      ...existing,
      ...dto,
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    const existing = this.store.get(id);
    if (!existing) return false;
    this.store.set(id, { ...existing, active: false, updatedAt: new Date() });
    return true;
  }

  count(): number {
    return Array.from(this.store.values()).filter((f) => f.active).length;
  }
}
