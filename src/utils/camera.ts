export async function primeCameraPerms(): Promise<void> {
  try {
    const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
    tempStream.getTracks().forEach(track => track.stop());
  } catch (error: any) {
    throw new Error('Доступ к камере запрещён: ' + error.message);
  }
}

export async function getCameraDevices(): Promise<MediaDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(device => device.kind === 'videoinput');
}

export async function startCameraStream(deviceId: string, resolution: string): Promise<MediaStream> {
  const constraints: MediaStreamConstraints = {
    video: {} as MediaTrackConstraints
  };

  if (deviceId) {
    constraints.video = { ...constraints.video, deviceId: { exact: deviceId } };
  }

  if (resolution !== 'default') {
    const [width, height] = resolution.split('x').map(Number);
    constraints.video = {
      ...constraints.video,
      width: { exact: width },
      height: { exact: height }
    };
  }

  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error: any) {
    throw new Error('Ошибка камеры: ' + error.message);
  }
}