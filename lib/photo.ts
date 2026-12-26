import * as ImagePicker from 'expo-image-picker';

export interface Photo { uri: string; width: number; height: number }

/** Asks for one photo. "denied" means the camera is switched off for Borrow in the phone's settings. */
export async function getPhoto(from: 'camera' | 'library'): Promise<Photo | 'denied' | undefined> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return 'denied';
  const result = await (from === 'camera' ? ImagePicker.launchCameraAsync(options) : ImagePicker.launchImageLibraryAsync(options));
  const asset = result.assets?.[0];
  return asset && { uri: asset.uri, width: asset.width || 1, height: asset.height || 1 };
}
