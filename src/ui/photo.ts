export type PhotoVariant = 'academy' | 'portrait';

/** Фотография в деле: спрайт Андре из SS14, а не нарисованный портрет. */
export function photoArt(_variant: PhotoVariant): string {
  return '<img class="photo-sprite" src="/assets/textures/andre-reference.png" alt="Андре Люсайн, 3019" draggable="false">';
}
