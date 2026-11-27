import { Service, signal } from '@angular/core';
import { Kitsune } from './kitsune';

@Service()
export class GestionKitsunes {
  private readonly listeKitsunes=signal<Kitsune[]>([
    { id: 1, nom: 'A', description: "fire", pv: 80, force: 18, vitesse: 9, enRepos: false, victoires: 3, boost: false },
    { id: 2, nom: 'B', description: 'spring', pv: 110, force: 12, vitesse: 6, enRepos: false, victoires: 1, boost: true },
    { id: 3, nom: 'C', description: "autumn", pv: 70, force: 22, vitesse: 10, enRepos: true, victoires: 5, boost: false },
    { id: 4, nom: 'D', description: 'summer', pv: 95, force: 15, vitesse: 7, enRepos: false, victoires: 7, boost: false },
    { id: 5, nom: 'E', description: "winter", pv: 100, force: 14, vitesse: 5, enRepos: false, victoires: 0, boost: true },
  ]);

  public readonly kitsunes = this.listeKitsunes.asReadonly();

  getKitsune(id: number): Kitsune | undefined {
    return this.listeKitsunes().find((k) => k.id === id);
  }

  booster(id: number): void {
  this.listeKitsunes.update((liste) =>
    liste.map((k) => (k.id === id ? { ...k, boost: true } : k))
  );
  }

  nomExiste(nom: string): boolean {
    const nomNormalise = nom.trim().toLowerCase();
    return this.listeKitsunes().some((k) => k.nom.trim().toLowerCase() === nomNormalise);
  }

  ajouter(nom: string, description: string, pv: number, force: number, vitesse: number): void {
    const nouvelId = Math.max(0, ...this.listeKitsunes().map((k) => k.id)) + 1;
    const nouveau: Kitsune = {
      id: nouvelId, nom: nom.trim(), description, pv, force, vitesse,
      enRepos: false,
      victoires: 0,
      boost: false,
    };
    this.listeKitsunes.update((liste) => [...liste, nouveau]);
  }

  terminerCombat(gagnantId: number, perdantId: number): void {
    this.listeKitsunes.update((liste) =>
      liste.map((k) => {
        if (k.id === gagnantId) {
          return { ...k, victoires: k.victoires + 1, boost: false };
        }
        if (k.id === perdantId) {
          return { ...k, enRepos: true, boost: false };
        }
        return k;
      })
    );
    setTimeout(() => this.reveiller(perdantId), 60000);
  }

  private reveiller(id: number): void {
    this.listeKitsunes.update((liste) =>
      liste.map((k) => (k.id === id ? { ...k, enRepos: false } : k))
    );
  }

}
