import {roster,grid} from './kart_roster.js'
import {tracks,cups} from './track_catalog.js'
import {items} from './item_catalog.js'
import {gimmicks} from './course_gimmicks.js'
export const modes=['Grand Cup','Single Race','Glass Trial','Elimination Heat']
export const census=[
 roster.length+'-RACER ROSTER',grid.length+'-KART GRIDS',
 tracks.length+' TRACKS',cups.length+' CUPS',items.length+' ITEMS',modes.length+' MODES',
 gimmicks.length+' SIGNATURE GIMMICKS'
].join(' · ')
