import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import configPrettier from 'eslint-config-prettier'

// .vue 使用的 TS 规则集
const tsRecommendedRules = tseslint.configs.recommended.reduce((rules, config) => ({ ...rules, ...config.rules }), {})

// TS 规则的项目级放宽，TS 段与 Vue 段共用
const tsRuleOverrides = {
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { disallowTypeAnnotations: false, fixStyle: 'inline-type-imports' }
  ],
  '@typescript-eslint/explicit-function-return-type': 'off',
  '@typescript-eslint/explicit-module-boundary-types': 'off',
  '@typescript-eslint/no-explicit-any': 'off',
  '@typescript-eslint/no-empty-function': 'off',
  '@typescript-eslint/no-non-null-assertion': 'off',
  '@typescript-eslint/no-unused-expressions': 'off',
  '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
  '@typescript-eslint/no-use-before-define': 'off',
  '@typescript-eslint/ban-ts-comment': 'off'
}

export default defineConfig([
  // 全局忽略
  globalIgnores(['dist/**', 'node_modules/**', 'public/**', 'src/assets/**', 'coverage/**']),

  // JavaScript / 配置文件
  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: {
        module: 'writable',
        exports: 'writable',
        require: 'readonly',
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly'
      }
    }
  },

  // TypeScript
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [tseslint.configs.recommended],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
      }
    },
    rules: tsRuleOverrides
  },

  // Vue 单文件组件
  {
    files: ['**/*.vue'],
    extends: [pluginVue.configs['flat/recommended']],
    plugins: {
      vue: pluginVue,
      '@typescript-eslint': tseslint.plugin
    },
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        ecmaFeatures: { jsx: true }
      }
    },
    rules: {
      ...tsRecommendedRules,
      ...tsRuleOverrides,
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off'
    }
  },

  // 类型声明文件
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off'
    }
  },

  // 全语言通用规则
  {
    rules: {
      'no-var': 'error',
      'no-debugger': 'error',
      'no-duplicate-case': 'error',
      // 允许空 catch
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-useless-escape': 'off'
    }
  },

  // 关闭与 Prettier 冲突的排版规则，必须放在最后
  {
    rules: {
      ...configPrettier.rules
    }
  }
])
