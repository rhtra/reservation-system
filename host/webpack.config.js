const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;
const path = require('path');
const dotenv = require('dotenv');
module.exports = (env, argv) => {

  const mode = argv.mode || 'development';

  // Load environment variables
  dotenv.config({
    path: path.resolve(__dirname, `.env.${mode}`)
  });

  const requiredEnv = [
    'BOOKING_REMOTE',
    'COURTS_REMOTE',
    'ADMIN_REMOTE'
  ];

  requiredEnv.forEach((key) => {
    if (!process.env[key]) {
      throw new Error(`Missing environment variable: ${key}`);
    }
  });
  
  return {
    entry: './src/index.tsx',
    output: { publicPath: 'auto', clean: true },
    resolve: { extensions: ['.tsx', '.ts', '.jsx', '.js'] },
    devServer: { port: 3000, historyApiFallback: true, headers: { 'Access-Control-Allow-Origin': '*' } },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'ts-loader',
            options: {
              transpileOnly: true,
            },
          },
        },
      ],
    },
    plugins: [new ModuleFederationPlugin({
      name: 'host',
      remotes: {
        booking: process.env.BOOKING_REMOTE,
        courts: process.env.COURTS_REMOTE,
        admin: process.env.ADMIN_REMOTE
      },
      shared: { react: { singleton: true, requiredVersion: deps.react }, 'react-dom': { singleton: true, requiredVersion: deps['react-dom'] }, '@mui/material': { singleton: true, requiredVersion: deps['@mui/material'] } }
    }), new HtmlWebpackPlugin({ template: './src/index.html' })]
  }
};
