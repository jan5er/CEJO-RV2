import { GameContinents } from '@/app/useGame';
import { getMapGeoData as getApiMapGeoData } from '../api/apiGeoService';
import { getMockMapGeoData } from '../api/mockGeoService';

const useMockGeo = process.env.NEXT_PUBLIC_USE_MOCK_GEO === 'true';

export const getMapGeoData = (continent: GameContinents, signal?: AbortSignal) =>
  useMockGeo ? getMockMapGeoData(continent) : getApiMapGeoData(signal);
