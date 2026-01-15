import { trigger, transition, style, animate } from '@angular/animations';

export const slideUpAnimation = trigger('slideUp', [
  transition(':enter', [
    style({ transform: 'translateY(20px)', opacity: 0 }),
    animate(
      '400ms cubic-bezier(0.16, 1, 0.3, 1)',
      style({ transform: 'translateY(0)', opacity: 1 })
    ),
  ]),
]);

export const slideInRightAnimation = trigger('slideInRight', [
  transition(':enter', [
    style({ transform: 'translateX(20px)', opacity: 0 }),
    animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
  ]),
]);
