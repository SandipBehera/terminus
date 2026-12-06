import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Line } from './line/line';
import { Point } from './point/point';

export const routes: Routes = [
    {path: '', component: Home, title: 'Terminus — Projects'},
    {path: 'the-line', component: Line, title: 'The Line', data: {title: 'The Line'}},
    {path: 'the-pointe', component: Point, title: 'The Pointe', data: {title: 'The Pointe'}},
    {path: '**', redirectTo: ''},
];
