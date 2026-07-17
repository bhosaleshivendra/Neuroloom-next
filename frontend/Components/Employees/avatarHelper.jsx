import optimusImg from '../../src/assets/autobots/optimus.jpg';
import atlasImg from '../../src/assets/autobots/atlas.jpg';
import cipherImg from '../../src/assets/autobots/cipher.jpg';
import nexusImg from '../../src/assets/autobots/nexus.jpg';

export const getAgentAvatar = (name) => {
  if (!name) return `https://robohash.org/default.png?set=set1`;
  
  const norm = name.toLowerCase().trim();
  if (norm.includes('optimus')) return optimusImg;
  if (norm.includes('atlas')) return atlasImg;
  if (norm.includes('cipher')) return cipherImg;
  if (norm.includes('nexus')) return nexusImg;
  
  // Dynamic fallback: RoboHash robot
  return `https://robohash.org/${encodeURIComponent(name)}.png?set=set1`;
};
