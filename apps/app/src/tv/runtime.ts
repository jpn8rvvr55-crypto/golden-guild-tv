import { Platform } from 'react-native';

/** Runtime TV flag from react-native-tvos. False on web, iOS phone, and Android phone. */
export const isTelevision = Boolean((Platform as { isTV?: boolean }).isTV);
