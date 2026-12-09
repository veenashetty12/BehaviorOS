
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        // CI-only placeholder values.
        // Never use these for production deployment.
        DATABASE_URL = 'postgresql://test:test@localhost:5432/testdb'
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_placeholder'
        CLERK_SECRET_KEY = 'sk_test_placeholder'
        SKIP_ENV_VALIDATION = '1'

        CI = 'true'
    }

    stages {

        stage('Detect Workspace') {
            steps {
                script {
                    if (fileExists('package.json')) {
                        env.APP_DIR = '.'
                    } else if (fileExists('behavioros/package.json')) {
                        env.APP_DIR = 'behavioros'
                    } else {
                        error 'package.json not found!'
                    }

                    echo "Application directory: ${env.APP_DIR}"
                }
            }
        }

        stage('Environment Check') {
            steps {
                dir("${env.APP_DIR}") {
                    bat '''
                        echo Checking Node.js...
                        node --version

                        echo Checking npm...
                        npm --version
                    '''
                }
            }
        }

        stage('Install Dependencies') {
            steps {
                dir("${env.APP_DIR}") {
                    bat 'npm ci'
                }
            }
        }

        stage('Generate Prisma Client') {
            steps {
                dir("${env.APP_DIR}") {
                    bat 'npx prisma generate'
                }
            }
        }

        stage('Type-Check & Lint') {
            parallel {

                stage('TypeScript') {
                    steps {
                        dir("${env.APP_DIR}") {
                            bat 'npx tsc --noEmit'
                        }
                    }
                }

                stage('ESLint') {
                    steps {
                        dir("${env.APP_DIR}") {
                            bat 'npm run lint'
                        }
                    }
                }
            }
        }

        stage('Unit Tests & Coverage') {
            steps {
                dir("${env.APP_DIR}") {
                    bat 'npm run test:coverage'
                }
            }
        }

        stage('Production Build') {
            steps {
                dir("${env.APP_DIR}") {
                    bat 'npm run build'
                }
            }
        }

        stage('Verify Build') {
            steps {
                dir("${env.APP_DIR}") {
                    script {
                        if (!fileExists('.next/BUILD_ID')) {
                            error 'Production build verification failed!'
                        }

                        echo 'Production build verified successfully!'
                    }
                }
            }
        }
    }

    post {
        always {
            script {
                def app = env.APP_DIR ?: '.'

                archiveArtifacts(
                    artifacts: "${app}/coverage/**/*,${app}/.next/BUILD_ID",
                    allowEmptyArchive: true
                )
            }
        }

        success {
            echo '''
            =====================================
                BEHAVIOROS CI PIPELINE PASSED
            =====================================
                Dependencies: Installed
                Prisma: Generated
                TypeScript: Passed
                ESLint: Passed
                Tests: Passed
                Production Build: Passed
            =====================================
            '''
        }

        failure {
            echo '''
            =====================================
                BEHAVIOROS CI PIPELINE FAILED
            =====================================
                Check the failed stage in Console Output.
            =====================================
            '''
        }

        cleanup {
            echo 'BehaviorOS CI pipeline completed.'
        }
    }
}
