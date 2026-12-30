export type Cents = number;
export type Member = 'P1' | 'P2';
export type Holder = Member | 'C';
export interface Meta { id: string; rev?: string; ancetres?: string[]; modifieLe?: string; supprime?: boolean }
export interface Account extends Meta { kind: 'compte'; nom: string; titulaire: Holder; nature: 'courant' | 'epargne' | 'especes' | 'titres'; initial: Cents; archive?: boolean }
export interface Operation extends Meta {
  kind: 'op'; type: 'revenu' | 'depense' | 'avoir' | 'transfert' | 'ajustement'; montant: Cents; date: string; compte: string;
  vers?: string; motif?: string; categorie?: string; benef?: 'F' | Member; partP1?: number; de?: Holder; horsRepartition?: boolean;
  fixe?: boolean; exceptionnel?: boolean; libelle?: string;
}
export interface Closure extends Meta { kind: 'cloture'; mois: string; r: number; revenus: Record<Member, Cents> }
export interface Recurrence extends Meta { kind: 'recurrence'; debut: string; fin?: string; frequence: number; montant: Cents }
/** Toute autre fiche est conservée telle quelle */
export interface Other extends Meta { kind: string; [field: string]: unknown }
