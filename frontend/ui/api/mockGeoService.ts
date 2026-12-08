import { GameContinents } from '@/app/useGame';
import { getBundledMapGeoData } from './apiGeoService';
import type { MapGeoData } from './types';

export const getMockMapGeoData = async (continent: GameContinents): Promise<MapGeoData> =>
  getBundledMapGeoData(continent);
