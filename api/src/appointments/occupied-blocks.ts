import { addMinutes, isBefore, roundToNearestMinutes } from 'date-fns';

export const BLOCK_MINUTES = 10;

export function occupiedBlocks(start: Date, end: Date): Date[] {
  const blocks: Date[] = [];

  for (
    let block = roundToNearestMinutes(start, {
      nearestTo: BLOCK_MINUTES,
      roundingMethod: 'floor',
    });
    isBefore(block, end);
    block = addMinutes(block, BLOCK_MINUTES)
  ) {
    blocks.push(block);
  }

  return blocks;
}
