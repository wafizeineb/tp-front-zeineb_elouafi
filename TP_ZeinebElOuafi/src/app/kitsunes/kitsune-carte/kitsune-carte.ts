import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Kitsune } from '../kitsune';

@Component({
  selector: 'app-kitsune-carte',
  imports: [RouterLink],
  templateUrl: './kitsune-carte.html',
  styleUrl: './kitsune-carte.css',
})
export class KitsuneCarte {
  readonly kitsune = input.required<Kitsune>();
}
