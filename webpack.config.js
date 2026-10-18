import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { constants as zlibConstants } from 'node:zlib';
import webpack from 'webpack';
import dotenv from 'dotenv';
import TerserPlugin from 'terser-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import CssMinimizerPlugin from 'css-minimizer-webpack-plugin';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import CompressionPlugin from 'compression-webpack-plugin';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { optimize as optimizeSvg } from 'svgo';

const root = path.dirname(fileURLToPath(import.meta.url));
const environmentFile = path.join(root, '.env');
dotenv.config({ path: environmentFile, quiet: true });

/** Build-time Web identifiers are public in the browser; never inject server secrets. */
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.FIREBASE_APP_ID || '',
};

export default function configure(_env = {}, argv = {}) {
  const production = argv.mode === 'production';

  return {
    context: root,
    mode: production ? 'production' : 'development',
    target: ['web', 'es2022'],
    // CSS is an entry dependency: no changes to main.ts or application HTML required.
    entry: { main: ['./src/styles.css', './src/main.ts'] },
    output: {
      path: path.join(root, 'dist'),
      // Stable entry names preserve the existing root HTML for Serve and Live Server.
      filename: '[name].js',
      chunkFilename: 'chunks/[name].[contenthash:12].js',
      assetModuleFilename: 'assets/[name].[contenthash:12][ext][query]',
      publicPath: 'auto',
      clean: true,
    },
    resolve: {
      extensions: ['.ts', '.js'],
      extensionAlias: { '.js': ['.ts', '.js'] },
    },
    devtool: production ? false : 'eval-cheap-module-source-map',
    cache: {
      type: 'filesystem',
      cacheDirectory: path.join(root, 'node_modules/.cache/webpack'),
      name: production ? 'production' : 'development',
      buildDependencies: {
        config: [fileURLToPath(import.meta.url), path.join(root, 'tailwind.config.js'),
          ...(fs.existsSync(environmentFile) ? [environmentFile] : [])],
      },
    },
    module: {
      rules: [
        {
          test: /\.ts$/i,
          exclude: /node_modules/,
          loader: 'ts-loader',
          options: { transpileOnly: false, compilerOptions: { sourceMap: !production } },
        },
        {
          test: /\.css$/i,
          sideEffects: true,
          use: [
            MiniCssExtractPlugin.loader,
            { loader: 'css-loader', options: { importLoaders: 1, sourceMap: !production } },
            {
              loader: 'postcss-loader',
              options: {
                sourceMap: !production,
                postcssOptions: {
                  plugins: [tailwindcss(path.join(root, 'tailwind.config.js')), autoprefixer()],
                },
              },
            },
          ],
        },
        {
          test: /\.(?:png|jpe?g|gif|webp|avif|svg)$/i,
          type: 'asset',
          parser: { dataUrlCondition: { maxSize: 4096 } },
        },
        { test: /\.(?:woff2?|ttf|otf|eot)$/i, type: 'asset/resource' },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        __FIREBASE_CONFIG__: JSON.stringify(firebaseConfig),
        __FIREBASE_APP_CHECK_SITE_KEY__: JSON.stringify(process.env.FIREBASE_APP_CHECK_SITE_KEY || ''),
      }),
      new MiniCssExtractPlugin({ filename: 'styles.css', chunkFilename: 'chunks/[name].[contenthash:12].css' }),
      new HtmlWebpackPlugin({
        filename: 'index.html',
        // The source HTML already declares its stylesheet and module script.
        // Keeping those declarations avoids duplicate execution and preserves module semantics.
        inject: false,
        templateContent: () => fs.readFileSync(path.join(root, 'index.html'), 'utf8').replaceAll('./dist/', './'),
        minify: production ? {
          collapseWhitespace: true,
          removeComments: true,
          keepClosingSlash: true,
          minifyCSS: true,
          minifyJS: true,
        } : false,
      }),
      new CopyWebpackPlugin({ patterns: [{
        from: path.join(root, 'public'),
        to: '.',
        transform(content, absolutePath) {
          if (!production || path.extname(absolutePath).toLowerCase() !== '.svg') return content;
          // Lossless cleanup only: retain paths, dimensions, viewBox and brand colors.
          return optimizeSvg(content.toString(), {
            path: absolutePath,
            multipass: true,
            plugins: ['removeComments', 'removeMetadata', 'cleanupAttrs', 'sortAttrs'],
          }).data;
        },
      }] }),
      ...(production ? [
        new CompressionPlugin({
          filename: '[path][base].gz',
          algorithm: 'gzip',
          test: /\.(?:js|css|html|svg|json)$/i,
          compressionOptions: { level: 9 },
          threshold: 1024,
          minRatio: 0.8,
          deleteOriginalAssets: false,
        }),
        new CompressionPlugin({
          filename: '[path][base].br',
          algorithm: 'brotliCompress',
          test: /\.(?:js|css|html|svg|json)$/i,
          compressionOptions: { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 } },
          threshold: 1024,
          minRatio: 0.8,
          deleteOriginalAssets: false,
        }),
      ] : []),
    ],
    optimization: {
      minimize: production,
      minimizer: [
        new TerserPlugin({
          parallel: true,
          extractComments: false,
          terserOptions: { compress: { passes: 2 }, mangle: true, format: { comments: false } },
        }),
        new CssMinimizerPlugin({ parallel: true }),
      ],
      usedExports: production,
      sideEffects: true,
      concatenateModules: production,
      moduleIds: 'deterministic',
      chunkIds: 'deterministic',
      // Keep one initial script; extracted async chunks preserve lazy Firebase loading.
      runtimeChunk: false,
      splitChunks: {
        chunks: 'async',
        cacheGroups: {
          firebase: { test: /[\\/]node_modules[\\/](?:@firebase|firebase)[\\/]/, name: 'firebase', chunks: 'async', priority: 20, enforce: true },
        },
      },
    },
    performance: {
      hints: production ? 'warning' : false,
      maxEntrypointSize: 256 * 1024,
      maxAssetSize: 256 * 1024,
      assetFilter: filename => !/\.(?:gz|br|map)$/i.test(filename),
    },
    stats: { preset: 'normal', modules: false, children: false },
    devServer: {
      host: 'localhost',
      port: 8080,
      hot: true,
      liveReload: true,
      compress: true,
      static: { directory: root, watch: true, serveIndex: false, staticOptions: { dotfiles: 'deny' } },
      devMiddleware: { publicPath: '/dist/' },
      watchFiles: ['index.html', 'src/**/*.ts', 'src/**/*.css', 'public/**/*', 'tailwind.config.js'],
    },
  };
}
