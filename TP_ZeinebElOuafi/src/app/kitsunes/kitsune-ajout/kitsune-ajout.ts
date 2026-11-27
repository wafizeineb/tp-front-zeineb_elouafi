import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { GestionKitsunes } from '../gestion-kitsunes';

@Component({
  selector: 'app-kitsune-ajout',
  imports: [FormRoot, FormField],
  templateUrl: './kitsune-ajout.html',
  styleUrl: './kitsune-ajout.css',
})
export class KitsuneAjout {
  private gestionKitsunes = inject(GestionKitsunes);
  private router = inject(Router);

  protected readonly model = signal<{
    nom: string;
    description: string;
    pv: number | null;
    force: number | null;
    vitesse: number | null;
  }>({nom: '', description: '', pv: null, force: null, vitesse: null, });

  protected readonly form = form(
    this.model,
    (schema) => {
      required(schema.nom, { message: 'Le nom est obligatoire' });
      required(schema.description, { message: 'La description est obligatoire' });
      required(schema.pv, { message: 'Les PV sont obligatoires' });
      required(schema.force, { message: 'La force est obligatoire' });
      required(schema.vitesse, { message: 'La vitesse est obligatoire' });
    },
    {
      submission: {
        action: async () => {
          this.creer();
        },
      },
    }
  );

  protected readonly nomDejaPris = computed(() =>
    this.gestionKitsunes.nomExiste(this.form.nom().value())
  );

  private creer(): void {
    const valeur = this.form().value();
    if (this.gestionKitsunes.nomExiste(valeur.nom)) {
      return;
    }

    this.gestionKitsunes.ajouter(
      valeur.nom,
      valeur.description,
      Number(valeur.pv),
      Number(valeur.force),
      Number(valeur.vitesse)
    );
    this.router.navigate(['/kitsunes']);
  }
}
