const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;
module.exports = {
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
      booking: 'booking@https://rally-booking-by-art.netlify.app/remoteEntry.js',
      courts: 'courts@https://rally-courts-by-art.netlify.app/remoteEntry.js',
      admin: 'admin@https://rally-admin-by-art.netlify.app/remoteEntry.js'
    },
    shared: { react: { singleton: true, requiredVersion: deps.react }, 'react-dom': { singleton: true, requiredVersion: deps['react-dom'] }, '@mui/material': { singleton: true, requiredVersion: deps['@mui/material'] } }
  }), new HtmlWebpackPlugin({ template: './src/index.html' })]
};
