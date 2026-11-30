// Jenkins 构建通知共享库示例（企业微信/钉钉 Webhook）
//
// 用法一：Jenkinsfile 中直接内联调用
//   node { stage('构建通知') { yuxmNotify("构建${currentBuild.result}", "任务: ${env.JOB_NAME} #${env.BUILD_NUMBER}") } }
//
// 用法二：放入共享库 vars/yuxmNotify.groovy，在 pipeline post 块中调用
//   post {
//     success { yuxmNotify('构建成功', "任务: ${env.JOB_NAME} #${env.BUILD_NUMBER} 耗时 ${currentBuild.durationString}") }
//     failure { yuxmNotify('构建失败', "任务: ${env.JOB_NAME} #${env.BUILD_NUMBER}，请检查日志") }
//   }
//
// Webhook 地址放 Jenkins 凭据（secret text，ID 如 WECOM_WEBHOOK），避免明文入库。

def call(String title, String content) {
  withCredentials([string(credentialsId: 'WECOM_WEBHOOK', variable: 'WEBHOOK_URL')]) {
    def payload = [
        msgtype : 'markdown',
        markdown: [content: "## ${title}\n${content}\n> ${env.BUILD_URL}"]
    ] as Map

    sh """
      curl -s -X POST '${WEBHOOK_URL}' \
        -H 'Content-Type: application/json' \
        -d '${groovy.json.JsonOutput.toJson(payload)}'
    """
  }
}

// 钉钉版本（把 WEBHOOK 换成钉钉机器人，msgtype 同为 markdown 即可复用）
// def dingtalk(String title, String content) { ... }
