module.exports = {
  configureWebpack: {
    resolve: {
      alias: {
        vue$: require.resolve('vue/dist/vue.runtime.esm.js')
      }
    },
    module: {
      rules: [
        {
          test: /\.csv$/,
          loader: 'csv-loader',
          options: {
            dynamicTyping: true,
            header: true,
            skipEmptyLines: true
          }
        }
      ]
    }
  },
  lintOnSave: false,
  pluginOptions: {
    lintStyleOnBuild: false,
    stylelint: {}
  },
  publicPath:
    process.env.NODE_ENV === 'production' && process.env.REPO_NAME
      ? '/' +
        process.env.REPO_NAME +
        __dirname.substring(process.env.GITHUB_WORKSPACE.length)
      : '/'
};
