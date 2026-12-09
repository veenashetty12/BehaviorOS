def appDir = '.'

pipeline {
  agent any

  tools {
    nodejs 'NodeJS-20' // Configure in Jenkins: Manage Jenkins -> Tools -> NodeJS
  }

  environment {
    DATABASE_URL = 'postgresql://test:test@localhost/testdb'
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_placeholder'
    CLERK_SECRET_KEY = 'sk_test_placeholder'
    SKIP_ENV_VALIDATION = '1'
  }

  stages {
    stage('Detect Workspace') {
      steps {
        script {
          appDir = fileExists('behavioros/package.json') ? 'behavioros' : '.'
        }
      }
    }

    stage('Install Dependencies') {
      steps {
        dir(appDir) {
          sh 'npm ci'
          sh 'node node_modules/prisma/build/index.js generate'
        }
      }
    }

    stage('Type-Check & Lint') {
      parallel {
        stage('TypeScript') {
          steps {
            dir(appDir) {
              sh 'node node_modules/typescript/bin/tsc --noEmit'
            }
          }
        }
        stage('ESLint') {
          steps {
            dir(appDir) {
              sh 'node node_modules/eslint/bin/eslint.js src --quiet'
            }
          }
        }
      }
    }

    stage('Unit Tests & Coverage') {
      steps {
        dir(appDir) {
          sh 'npm run test:coverage'
        }
      }
    }

    stage('Production Build') {
      steps {
        dir(appDir) {
          sh 'npm run build'
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: "${appDir}/coverage/**/*", allowEmptyArchive: true
    }
    success {
      echo 'CI Passed! Ready for CD deploy.'
    }
    failure {
      echo 'CI Failed! Check Console Output.'
    }
  }
}
