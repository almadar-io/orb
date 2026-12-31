const DOCKER_DOC = 'https://orb.almadar.io/docs/getting-started/installation#windows-with-docker';

function missingPlatformMessage(platform, packageName, version) {
  if (platform !== 'win32') {
    return [
      `Could not find the Orb binary: ${packageName}@${version} is not installed.`,
      'Try reinstalling: npm install -g @almadar/orb --include=optional',
    ].join('\n');
  }
  return [
    `The Windows program of Orb ${version} is not installed (looked for ${packageName}@${version}).`,
    'npm may have left it out (optional packages switched off), or not list it yet: a new version takes some minutes.',
    'To install the previous Windows version:',
    `  npm view ${packageName} version`,
    '  npm install -g @almadar/orb@<the version it prints>',
    `Orb also works on Windows in Docker: ${DOCKER_DOC}`,
    `If ${version} is already on npm, reinstall: npm install -g @almadar/orb@${version} --include=optional`,
  ].join('\n');
}

module.exports = { missingPlatformMessage };
