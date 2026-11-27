import { Routes } from '@angular/router';
import { KitsuneDetail } from './kitsunes/kitsune-detail/kitsune-detail';
import { KitsuneList } from './kitsunes/kitsune-list/kitsune-list';
import { KitsuneAjout } from './kitsunes/kitsune-ajout/kitsune-ajout';
import { KitsuneIntrouvable } from './kitsunes/kitsune-introuvable/kitsune-introuvable';
import { Bataille } from './bataille/bataille';

export const routes: Routes = [
  {path: 'kitsunes/:id', component: KitsuneDetail},
  {path: 'kitsunes', component: KitsuneList },
  {path: 'kitsunes/:id', component: KitsuneDetail },
  {path: 'ajout', component: KitsuneAjout },
  {path: 'kitsune-introuvable', component: KitsuneIntrouvable },
  {path: 'bataille', component: Bataille },
];


