<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const BASE_URL = 'https://jsonplaceholder.typicode.com/posts'

const items = ref([])
const textInput = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

const handleRead = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await axios.get(BASE_URL, { params: { _limit: 3 } })
    items.value = response.data
  } catch (error) {
    console.error('GET 실패:', error)
    errorMessage.value = 'JSON 데이터를 불러오지 못했습니다.'
  } finally {
    isLoading.value = false
  }
}

const handleCreate = async () => {
  const title = textInput.value.trim()
  if (!title) {
    ElMessage.warning('추가할 제목을 입력해 주세요.')
    return
  }

  try {
    const response = await axios.post(BASE_URL, {
      title,
      body: 'Vue Axios Code Challenge에서 작성한 게시물입니다.',
      userId: 1,
    })
    items.value.unshift({ ...response.data, id: Date.now() })
    textInput.value = ''
    ElMessage.success('POST 요청이 완료되었습니다.')
  } catch (error) {
    console.error('POST 실패:', error)
    ElMessage.error('게시물을 추가하지 못했습니다.')
  }
}

const handleUpdate = async (item) => {
  try {
    await axios.patch(`${BASE_URL}/${item.id > 100 ? 1 : item.id}`, {
      title: `${item.title} (수정됨)`,
    })
    item.title = `${item.title} (수정됨)`
    ElMessage.success('PATCH 요청이 완료되었습니다.')
  } catch (error) {
    console.error('PATCH 실패:', error)
    ElMessage.error('게시물을 수정하지 못했습니다.')
  }
}

const handleDelete = async (item) => {
  try {
    await ElMessageBox.confirm(`“${item.title}” 항목을 삭제할까요?`, '삭제 확인', {
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
      type: 'warning',
    })
    await axios.delete(`${BASE_URL}/${item.id > 100 ? 1 : item.id}`)
    items.value = items.value.filter((currentItem) => currentItem.id !== item.id)
    ElMessage.success('DELETE 요청이 완료되었습니다.')
  } catch (error) {
    if (error === 'cancel' || error === 'close') return
    console.error('DELETE 실패:', error)
    ElMessage.error('게시물을 삭제하지 못했습니다.')
  }
}

onMounted(handleRead)
</script>

<template>
  <section class="challenge-panel">
    <div class="challenge-heading">
      <div>
        <span class="challenge-kicker">PAGE 211 · AXIOS JSON</span>
        <h3>JSONPlaceholder CRUD</h3>
      </div>
      <el-button :loading="isLoading" @click="handleRead">GET 새로고침</el-button>
    </div>

    <div class="json-create-row">
      <el-input v-model="textInput" placeholder="새 게시물 제목" @keyup.enter="handleCreate" />
      <el-button type="success" @click="handleCreate">POST 추가</el-button>
    </div>

    <el-alert v-if="errorMessage" :title="errorMessage" type="error" :closable="false" show-icon />

    <el-skeleton v-if="isLoading" :rows="3" animated />
    <el-table v-else :data="items" stripe empty-text="표시할 게시물이 없습니다.">
      <el-table-column prop="id" label="ID" width="90" />
      <el-table-column prop="title" label="제목" min-width="260" />
      <el-table-column label="작업" width="180" align="right">
        <template #default="scope">
          <el-button size="small" @click="handleUpdate(scope.row)">PATCH</el-button>
          <el-button size="small" type="danger" plain @click="handleDelete(scope.row)"
            >DELETE</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <p class="challenge-note">
      JSONPlaceholder는 학습용 Fake API이므로 서버 변경사항은 새로고침 후 초기화됩니다.
    </p>
  </section>
</template>
