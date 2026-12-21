import { webpack } from '@remotion/bundler';
import { Config } from '@remotion/cli/config';
import { readVoiceManifests } from './voice-manifest.config';

Config.setOverwriteOutput(true);

Config.overrideWebpackConfig(config => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    new webpack.DefinePlugin({
      __VOICE_MANIFEST__: JSON.stringify(readVoiceManifests()),
    }),
  ],
}));
