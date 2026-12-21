const CODE = {

  semStrategy: `public class CodigoSemStrategy {

    public static BigDecimal calculate(BigDecimal amount, String taxType) {

        if (taxType.equals("ICMS")) {
            return calculatePercent(amount, 4);
        }

        if (taxType.equals("ISS")) {
            return calculatePercent(amount, 11);
        }

        if (taxType.equals("IPI")) {
            return calculatePercent(amount, 15);
        }

        throw new IllegalArgumentException("Invalid tax type");
    }
}`,

  taxTypeStrategy: `// Estratégia: a interface (contrato)
public interface TaxTypeStrategy {
    BigDecimal calculate(BigDecimal amount);
}`,

  concreteStrategies: `public class ISS implements TaxTypeStrategy {
    @Override
    public BigDecimal calculate(BigDecimal amount) {
        return amount.multiply(BigDecimal.valueOf(11))
                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }
}

public class ICMS implements TaxTypeStrategy {
    @Override
    public BigDecimal calculate(BigDecimal amount) {
        return amount.multiply(BigDecimal.valueOf(4))
                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }
}

public class IPI implements TaxTypeStrategy {
    @Override
    public BigDecimal calculate(BigDecimal amount) {
        return amount.multiply(BigDecimal.valueOf(15))
                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }
}`,

  taxCalculator: `public class TaxCalculator {

    private TaxTypeStrategy taxType;   // armazena a strategy

    public BigDecimal calculate(BigDecimal amount) {
        return taxType.calculate(amount);  // delega
    }

    public void setTaxType(TaxTypeStrategy taxType) {
        this.taxType = taxType;            // injeta
    }
}`,

  commit2: `// TaxController — commit 2 (003aef4)
public void calculate(TaxRequestDTO request) {

    TaxTypeStrategy taxStrategy = switch (taxType) {
        case "ISS"  -> new ISS();
        case "ICMS" -> new ICMS();
        case "IPI"  -> new IPI();
        default     -> throw new IllegalArgumentException("Invalid tax type");
    };

    // ⚠️ TaxCalculator existe no campo mas nunca aparece aqui
    BigDecimal tax = taxStrategy.calculate(amount);
}`,

  commit3: `// TaxController — commit 3 (ab83249)
// O comentário no código dizia:
//   TaxCalculator.setStrategy() → TaxCalculator.calculate() → ISS.calculate()
// Mas o código fazia:

public void calculate(TaxRequestDTO request) {

    TaxTypeStrategy taxStrategy = switch (taxType) {
        case "ISS"  -> new ISS();
        case "ICMS" -> new ICMS();
        case "IPI"  -> new IPI();
        default     -> throw new IllegalArgumentException("Invalid tax type");
    };

    serviceTaxCalculator.setTaxType(taxStrategy);    // ✓ setou
    BigDecimal tax = taxStrategy.calculate(amount);  // ✗ bypassa o Context
}`,

  commit3Correto: `// Correção: uma linha muda tudo
serviceTaxCalculator.setTaxType(taxStrategy);               // ✓ injeta
BigDecimal tax = serviceTaxCalculator.calculate(amount);    // ✓ usa o Context`,

  opcaoA: `// Opção A — Sem Context explícito (CodigoComStrategy.java)
// Simples, direto, correto
TaxCalculatorContext context = new TaxCalculatorContext(icms);
double result = context.calculate(1000);  // Context usado ✓`,

  opcaoB: `// Opção B — Com Context via setter (GoF clássico)
serviceTaxCalculator.setTaxType(taxStrategy);               // injeta ✓
BigDecimal tax = serviceTaxCalculator.calculate(amount);    // usa Context ✓`,

  commit3Linhas: [
    { code: '    TaxTypeStrategy taxStrategy = switch (taxType) {', highlight: '' },
    { code: '        case "ISS"  -> new ISS();',                    highlight: '' },
    { code: '        case "ICMS" -> new ICMS();',                   highlight: '' },
    { code: '        case "IPI"  -> new IPI();',                    highlight: '' },
    { code: '        default     -> throw new IllegalArgumentException(...);', highlight: '' },
    { code: '    };',                                               highlight: '' },
    { code: '',                                                     highlight: '' },
    { code: '    serviceTaxCalculator.setTaxType(taxStrategy);',    highlight: 'green', label: '✓ setTaxType chamado' },
    { code: '    BigDecimal tax = taxStrategy.calculate(amount);',  highlight: 'red',   label: '✗ bypassa o Context' },
  ],
};
