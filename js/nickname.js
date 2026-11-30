// 플레이어 닉네임 중복 확인.
// 지금 게임은 각자 기기에만 저장돼서 다른 사람의 닉네임을 알 수 없어요.
// 서버(Firebase, Supabase 등)를 붙이면 isAvailable / claim 두 함수만 서버 호출로 바꾸면 돼요.
export const nicknameService = {
  async isAvailable(nick) {
    // TODO(서버): 서버에 같은 닉네임이 있는지 확인
    return true;
  },
  async claim(nick, previous) {
    // TODO(서버): 새 닉네임을 등록하고 이전 닉네임을 풀어 주기
    return true;
  },
};
