export function groundHeight(x: number, z: number) {
  return Math.sin(x * 0.13) * 1.3 + Math.cos(z * 0.14) * 0.9 +
    Math.sin((x + z) * 0.22) * 0.35;
}

export function createWorld() {
  const beacons = [
    { x: 0, z: -9, name: "谷口信标", lit: false },
    { x: -13, z: -20, name: "西坡信标", lit: false },
    { x: 14, z: -29, name: "远峰信标", lit: false },
  ];

  const player = { x: 0, z: 3, heading: Math.PI };

  function movePlayer(x: number, z: number, distance: number) {
    const length = Math.hypot(x, z);
    if (!length) return;
    player.x = Math.max(-43, Math.min(43, player.x + x / length * distance));
    player.z = Math.max(-43, Math.min(43, player.z + z / length * distance));
    player.heading = Math.atan2(x, z);
  }

  function nearbyBeacon() {
    return beacons.find(beacon => !beacon.lit &&
      Math.hypot(beacon.x - player.x, beacon.z - player.z) < 2.7);
  }
  return { player, beacons, movePlayer, nearbyBeacon };
}
