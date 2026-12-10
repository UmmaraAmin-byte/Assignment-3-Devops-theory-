pipeline {
    agent any
    options { timestamps() }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

                stage('Code Linting') {
            steps {
                sh 'mkdir -p reports'
                sh '''
                    set +e
                    docker run --rm -v $WORKSPACE/app:/work -w /work node:20-alpine sh -c "npm install --no-audit --no-fund && npx eslint . -f stylish" > reports/eslint.txt 2>&1
                    status=$?
                    cat reports/eslint.txt
                    exit $status
                '''
            }
        }

        stage('Code Build') {
            steps {
                sh '''
                    docker run --rm -v $WORKSPACE/app:/work -w /work node:20-alpine sh -c "npm install --omit=dev && node --check server.js"
                '''
            }
        }

        stage('Containerized Deployment') {
            steps {
                sh '''
                    docker network create app-net || true
                    docker rm -f notes-app notes-db || true
                    docker run -d --name notes-db --network app-net mongo:6
                    docker build -t notes-app:${BUILD_NUMBER} ./app
                    docker run -d --name notes-app --network app-net -p 3000:3000 -e MONGO_URL=mongodb://notes-db:27017 notes-app:${BUILD_NUMBER}
                '''
                sh '''
                    for i in $(seq 1 20); do
                        if curl -sf http://localhost:3000/health; then echo; echo "App is up"; exit 0; fi
                        sleep 3
                    done
                    echo "App did not start"; docker logs notes-app; exit 1
                '''
            }
        }

        stage('Containerized Selenium Testing') {
            steps {
                sh '''
                    mkdir -p reports
                    docker build -t notes-selenium ./tests
                    docker run --rm --network app-net -e APP_URL=http://notes-app:3000 -v $WORKSPACE/reports:/tests/reports notes-selenium
                '''
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'reports/report.xml'
            archiveArtifacts artifacts: 'reports/*', allowEmptyArchive: true
            emailext(
                to: 'aminummara@gmail.com',
                subject: "Jenkins ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",
                body: """Build number: ${env.BUILD_NUMBER}
Pipeline status: ${currentBuild.currentResult}
Build URL: ${env.BUILD_URL}""",
                attachmentsPattern: 'reports/report.xml'
            )
        }
    }
}
