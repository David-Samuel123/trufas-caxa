/* script.js - lógica do carrinho e finalização */

const WA_NUMBER = "5545991015553"; // seu número já definido

let pedidos = []; // array de { nome, quantidade, precoUnitario }

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function alterarQuantidade(idInput, delta) {
  const input = document.getElementById(idInput);
  if (!input) return;
  let valor = parseInt(input.value || "1", 10);
  valor += delta;
  if (isNaN(valor) || valor < 1) valor = 1;
  input.value = valor;
}

function adicionarPedido(nome, preco, idInputQuantidade) {
  const input = document.getElementById(idInputQuantidade);
  if (!input) return;
  const quantidade = parseInt(input.value || "1", 10);
  if (isNaN(quantidade) || quantidade < 1) {
    alert("Quantidade inválida.");
    return;
  }

  const existente = pedidos.find(p => p.nome === nome);
  if (existente) {
    existente.quantidade += quantidade;
  } else {
    pedidos.push({ nome, quantidade, precoUnitario: preco });
  }

  atualizarLista();
}

function atualizarLista() {
  const lista = document.getElementById("lista-pedidos");
  const totalEl = document.getElementById("total");
  lista.innerHTML = "";

  let total = 0;
  pedidos.forEach((item, index) => {
    const itemTotal = item.precoUnitario * item.quantidade;
    total += itemTotal;

    const li = document.createElement("li");

    const texto = document.createElement("span");
    texto.textContent = `${item.quantidade}x ${item.nome} - ${formatCurrency(itemTotal)}`;

    const divBtns = document.createElement("div");

    // botão diminuir quantidade no carrinho
    const btnMenos = document.createElement("button");
    btnMenos.textContent = "–";
    btnMenos.title = "Diminuir 1";
    btnMenos.className = "botao-remover";
    btnMenos.style.marginRight = "6px";
    btnMenos.onclick = () => {
      if (item.quantidade > 1) {
        item.quantidade--;
      } else {
        // remover se chegar a zero
        pedidos.splice(index, 1);
      }
      atualizarLista();
    };

    // botão adicionar quantidade no carrinho
    const btnMais = document.createElement("button");
    btnMais.textContent = "+";
    btnMais.title = "Aumentar 1";
    btnMais.className = "botao-remover";
    btnMais.style.marginRight = "6px";
    btnMais.onclick = () => {
      item.quantidade++;
      atualizarLista();
    };

    // botão remover totalmente
    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Remover";
    btnRemover.className = "botao-remover";
    btnRemover.onclick = () => {
      pedidos.splice(index, 1);
      atualizarLista();
    };

    divBtns.appendChild(btnMenos);
    divBtns.appendChild(btnMais);
    divBtns.appendChild(btnRemover);

    li.appendChild(texto);
    li.appendChild(divBtns);
    lista.appendChild(li);
  });

  totalEl.textContent = `Total: ${formatCurrency(total)}`;
}

function toggleEndereco() {
  const entregaRadio = document.getElementById("entrega");
  const enderecoDiv = document.getElementById("enderecoDiv");
  const enderecoInput = document.getElementById("enderecoCliente");
  if (entregaRadio.checked) {
    enderecoDiv.style.display = "block";
    enderecoInput.setAttribute("required", "required");
  } else {
    enderecoDiv.style.display = "none";
    enderecoInput.removeAttribute("required");
  }
}

function finalizarPedido() {
  if (pedidos.length === 0) {
    alert("O carrinho está vazio. Adicione pelo menos um item.");
    return;
  }

  const nomeCliente = document.getElementById("nomeCliente").value.trim();
  if (!nomeCliente) {
    alert("Por favor, informe seu nome.");
    return;
  }

  const formaRetirada = document.querySelector('input[name="retiradaEntrega"]:checked').value;
  const enderecoCliente = (formaRetirada === "Entrega") ? document.getElementById("enderecoCliente").value.trim() : "";
  if (formaRetirada === "Entrega" && !enderecoCliente) {
    alert("Por favor, informe o endereço para entrega.");
    return;
  }

  const formaPagamento = document.getElementById("pagamento").value;
  if (!formaPagamento) {
    alert("Por favor, escolha a forma de pagamento.");
    return;
  }

  // Montar mensagem
  let mensagem = `🍬 Pedido - Delícias do David\nCliente: ${nomeCliente}\n\nItens:\n`;
  let total = 0;
  pedidos.forEach(item => {
    const itemTotal = item.precoUnitario * item.quantidade;
    total += itemTotal;
    mensagem += `• ${item.quantidade}x ${item.nome} - ${formatCurrency(itemTotal)}\n`;
  });
  mensagem += `\nTotal: ${formatCurrency(total)}\n`;
  mensagem += `Retirada/Entrega: ${formaRetirada}\n`;
  if (formaRetirada === "Entrega") mensagem += `Endereço: ${enderecoCliente}\n`;
  mensagem += `Forma de Pagamento: ${formaPagamento}\n\n`;

  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, "_blank");

  // limpar pedido após enviar
  pedidos = [];
  atualizarLista();
  // opcional: limpar formulário
  document.getElementById("form-pedido").reset();
  toggleEndereco(); // garante esconder endereço se necessário
}

/* inicialização: garantir total 0 e estado do endereco */
document.addEventListener("DOMContentLoaded", () => {
  atualizarLista();
  toggleEndereco();
});
