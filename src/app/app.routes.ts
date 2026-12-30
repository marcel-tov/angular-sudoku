import {CanMatchFn, Routes} from '@angular/router';
import {parseGrid} from './core/sudoku/grid';
import {HomeComponent} from './pages/home/home.component';
import {PageNotFoundComponent} from './pages/page-not-found/page-not-found.component';

const isPuzzle: CanMatchFn = (_route, [segment]) => parseGrid(segment.path) !== null;

export const routes: Routes = [
    {path: '', component: HomeComponent},
    // Share link, see ShareDialogComponent
    {path: ':grid', component: HomeComponent, canMatch: [isPuzzle]},
    {path: '**', component: PageNotFoundComponent},
];
