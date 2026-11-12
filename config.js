/* =============================================================
   CONFIGURAÇÃO DO SITE — "A Menina do Sótão"
   -------------------------------------------------------------
   Esta pasta é a versão COMPLETA (todos os jogos), usada por você
   no seu notebook (offline).

   Para publicar uma versão pública só com alguns jogos, rode:
       python3 tools/gerar-site-publico.py --jogos 1,2
   O script gera a pasta site-publico/ com a configuração certa.

  Não precisa editar este arquivo na mão — o script faz isso.
   ============================================================= */

window.LELI_CONFIG = {
  // Jogos que ficam disponíveis neste site.
  // Use os números dos jogos: 1 (Quem sou eu?), 2 (O que eu preciso
  // agora?), 3 (A chave do sótão), 4 (O que tem em meu sótão?),
  // 5 (Recadinho do Coração), 6 (Meus dragões), 7 (Tabuleiro),
  // 8 (Caixa de ferramentas).
  jogosPublicos: ['1', '2', '3', '4', '5', '6', '7', '8']
};
