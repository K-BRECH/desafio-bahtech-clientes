package br.com.bahtech.clientes;

import java.util.LinkedHashMap;
import java.util.Map;

/** Dados recebidos do formulário, com as regras de validação. */
public record ClienteForm(String nome, String cpf, String telefone, String cep, String cidade, String estado,
                          String endereco, String bairro, String numero, String complemento) {

    static String digitos(String v) { return v == null ? "" : v.replaceAll("\\D", ""); }
    static String texto(String v) { return v == null ? "" : v.trim(); }

    public Map<String, String> validar() {
        Map<String, String> e = new LinkedHashMap<>();
        campo(e, "nome", nome, 150);
        campo(e, "cidade", cidade, 100);
        campo(e, "endereco", endereco, 200);
        campo(e, "bairro", bairro, 100);
        campo(e, "numero", numero, 20);
        if (texto(complemento).length() > 100) e.put("complemento", "Máximo de 100 caracteres.");
        if (!cpfValido(digitos(cpf))) e.put("cpf", "CPF inválido.");
        int tel = digitos(telefone).length();
        if (tel < 10 || tel > 11) e.put("telefone", "Telefone inválido.");
        if (digitos(cep).length() != 8) e.put("cep", "CEP inválido.");
        if (!texto(estado).matches("[A-Za-z]{2}")) e.put("estado", "Informe a UF com 2 letras.");
        return e;
    }

    private static void campo(Map<String, String> e, String chave, String valor, int max) {
        String v = texto(valor);
        if (v.isEmpty()) e.put(chave, "Campo obrigatório.");
        else if (v.length() > max) e.put(chave, "Máximo de " + max + " caracteres.");
    }

    static boolean cpfValido(String c) {
        if (c.length() != 11 || c.chars().distinct().count() == 1) return false;
        for (int t = 9; t <= 10; t++) {
            int soma = 0;
            for (int i = 0; i < t; i++) soma += (c.charAt(i) - '0') * (t + 1 - i);
            if (((soma * 10) % 11) % 10 != c.charAt(t) - '0') return false;
        }
        return true;
    }

    public void aplicar(Cliente c) {
        c.setNome(texto(nome));
        c.setCpf(digitos(cpf));
        c.setTelefone(digitos(telefone));
        c.setCep(digitos(cep));
        c.setCidade(texto(cidade));
        c.setEstado(texto(estado).toUpperCase());
        c.setEndereco(texto(endereco));
        c.setBairro(texto(bairro));
        c.setNumero(texto(numero));
        c.setComplemento(texto(complemento).isEmpty() ? null : texto(complemento));
    }
}
