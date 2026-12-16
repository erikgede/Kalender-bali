import Constants from 'expo-constants';

/** Versi app dari app.json (mis. 0.2.0), sama dengan versi di toko. Dulu tertulis tetap "0.1". */
export const VERSI = Constants.expoConfig?.version ?? '';
